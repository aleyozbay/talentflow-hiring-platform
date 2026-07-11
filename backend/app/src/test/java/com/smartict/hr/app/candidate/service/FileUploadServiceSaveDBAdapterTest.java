package com.smartict.hr.app.candidate.service;

import com.smartict.hr.app.candidate.entity.Candidate;
import com.smartict.hr.app.candidate.repository.CandidateRepository;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.context.junit.jupiter.SpringExtension;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class FileUploadServiceSaveDBAdapterTest {
    @Mock
    CandidateServiceImpl candidateServiceImpl;

    @InjectMocks
    FileUploadServiceSaveDBAdapter fileUploadServiceSaveDBAdapter;

    @Test
    @DisplayName("Delegates saveDB to candidateService.updateCandidateCv")
    void testSaveDB() {
        Long candidateId = 1L;
        String url = "http://example.com/cv.pdf";

        fileUploadServiceSaveDBAdapter.saveDB(candidateId, url);

        verify(candidateServiceImpl, times(1)).updateCandidateCv(candidateId, url);
    }

    @Test
    @DisplayName("Delegates findUrlByCandidateId to candidateService.findById")
    void testFindUrlByCandidateId() {
        Long candidateId = 2L;

        Candidate candidate = new Candidate();
        candidate.setId(candidateId);
        candidate.setCvUrl("http://example.com/cv2.pdf");

        when(candidateServiceImpl.findById(candidateId)).thenReturn(candidate);

        String result = fileUploadServiceSaveDBAdapter.findUrlByCandidateId(candidateId);

        assertEquals("http://example.com/cv2.pdf", result);
        verify(candidateServiceImpl, times(1)).findById(candidateId);
    }


    @Test
    @DisplayName("Deletes candidate CV URL and saves candidate")
    void testDeleteCvUrlFromCandidateId() {
        Long candidateId = 3L;

        Candidate candidate = new Candidate();
        candidate.setId(candidateId);
        candidate.setCvUrl("http://example.com/oldcv.pdf");

        when(candidateServiceImpl.findById(candidateId)).thenReturn(candidate);

        fileUploadServiceSaveDBAdapter.deleteCvUrlFromCandidateId(candidateId);

        assertNull(candidate.getCvUrl()); // URL should be cleared
        verify(candidateServiceImpl, times(1)).findById(candidateId);
        verify(candidateServiceImpl, times(1)).save(candidate);
    }

}