package com.smartict.hr.uploadfile.service;

public interface FileUploadServiceSaveDB {
    void saveDB(Long id, String url);
    String findUrlByCandidateId(long id);
    void deleteCvUrlFromCandidateId(long id);
}
