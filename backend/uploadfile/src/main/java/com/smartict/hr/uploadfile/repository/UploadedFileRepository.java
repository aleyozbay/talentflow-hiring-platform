package com.smartict.hr.uploadfile.repository;

import com.smartict.hr.uploadfile.model.UploadedFile;
import com.smartict.hr.base.repository.BaseRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface UploadedFileRepository extends BaseRepository<UploadedFile> {
}
