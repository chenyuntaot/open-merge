//! Per-project changelists and shelves in the host's user data directory.

use ide_core::{IdeResult, project_dir};
use std::fs::{self, File, FileType};
use std::io;
use std::path::{Path, PathBuf};

pub struct LocalChangesStorage {
    base: PathBuf,
    root: PathBuf,
}

impl LocalChangesStorage {
    pub fn new(data: &Path, root: &Path) -> Self {
        Self { base: data.join("vcs"), root: root.into() }
    }

    pub fn changelists_file(&self) -> IdeResult<PathBuf> {
        Ok(self.directory(&self.root)?.join("changelists.json"))
    }

    pub fn shelf_dir(&self) -> IdeResult<PathBuf> {
        Ok(self.directory(&self.root)?.join("shelf"))
    }

    pub(crate) fn root(&self) -> &Path {
        &self.root
    }

    /// Old restoration markers store the absolute shelf path, which may belong to another project.
    pub(crate) fn relocate_legacy_shelf(&self, shelf: &mut PathBuf) -> IdeResult<()> {
        let Some(metadata) = shelf.parent().filter(|dir| dir.ends_with(project_dir::DIR)) else { return Ok(()) };
        if shelf.is_absolute()
            && shelf.ends_with("shelf")
            && let Some(root) = metadata.parent()
        {
            *shelf = self.directory(root)?.join("shelf");
        }
        Ok(())
    }

    fn directory(&self, root: &Path) -> IdeResult<PathBuf> {
        let destination = self.base.join(project_dir::key(root));
        if destination.is_dir() {
            return Ok(destination);
        }
        fs::create_dir_all(&self.base)?;
        let staging = tempfile::tempdir_in(&self.base)?;
        let legacy = root.join(project_dir::DIR);
        if file_type(&legacy)?.is_some_and(|kind| kind.is_dir()) {
            copy_file(&legacy.join("changelists.json"), &staging.path().join("changelists.json"))?;
            copy_shelf(&legacy.join("shelf"), &staging.path().join("shelf"))?;
        }
        // Publish the entire import at once. Another window or process may already have finished it.
        match fs::rename(staging.path(), &destination) {
            Ok(()) => Ok(destination),
            Err(_) if destination.is_dir() => Ok(destination),
            Err(error) => Err(error.into()),
        }
    }
}

fn file_type(path: &Path) -> io::Result<Option<FileType>> {
    match fs::symlink_metadata(path) {
        Ok(metadata) => Ok(Some(metadata.file_type())),
        Err(error) if error.kind() == io::ErrorKind::NotFound => Ok(None),
        Err(error) => Err(error),
    }
}

fn copy_file(source: &Path, destination: &Path) -> io::Result<()> {
    if file_type(source)?.is_some_and(|kind| kind.is_file()) {
        io::copy(&mut File::open(source)?, &mut File::create(destination)?)?;
    }
    Ok(())
}

/// Shelf snapshots sit beside the entry directories. Each entry contains only flat files.
fn copy_shelf(source: &Path, destination: &Path) -> io::Result<()> {
    if !file_type(source)?.is_some_and(|kind| kind.is_dir()) {
        return Ok(());
    }
    fs::create_dir(destination)?;
    for entry in fs::read_dir(source)? {
        let entry = entry?;
        let target = destination.join(entry.file_name());
        if entry.file_type()?.is_dir() {
            fs::create_dir(&target)?;
            for file in fs::read_dir(entry.path())? {
                let file = file?;
                copy_file(&file.path(), &target.join(file.file_name()))?;
            }
        } else {
            copy_file(&entry.path(), &target)?;
        }
    }
    Ok(())
}
