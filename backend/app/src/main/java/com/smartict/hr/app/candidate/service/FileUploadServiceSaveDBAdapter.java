package com.smartict.hr.app.candidate.service;

import com.smartict.hr.app.candidate.entity.Candidate;
import com.smartict.hr.uploadfile.service.FileUploadServiceSaveDB;
import lombok.AllArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@AllArgsConstructor
public class FileUploadServiceSaveDBAdapter implements FileUploadServiceSaveDB {

    private final CandidateServiceImpl candidateService;

    //Candidate cv url'sini update eden metod, uploadFile paketinde kullanılmak için eklendi.
    @Override
    public void saveDB(Long id, String url) {
        candidateService.updateCandidateCv(id, url);
    }

    @Override
    public String findUrlByCandidateId(long id) {
        return candidateService.findById(id).getCvUrl();
    }

    @Override
    public void deleteCvUrlFromCandidateId(long id) {
        Candidate candidate = candidateService.findById(id);
        candidate.setCvUrl(null);
        candidateService.save(candidate);
    }
}
