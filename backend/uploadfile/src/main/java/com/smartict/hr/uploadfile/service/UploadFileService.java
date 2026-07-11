package com.smartict.hr.uploadfile.service;

import com.smartict.hr.uploadfile.dto.UploadFileRequestDTO;
import com.smartict.hr.uploadfile.dto.UploadFileResponseDTO;
import com.smartict.hr.base.service.BaseService;
import com.smartict.hr.uploadfile.model.UploadedFile;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@Service
public interface UploadFileService extends BaseService<UploadFileRequestDTO, UploadFileResponseDTO> {
    UploadFileResponseDTO upload(Long id, MultipartFile file);
    UploadedFile findByUserId(Long userId);
    List<UploadedFile> uploadFiles();
    ResponseEntity<String> deleteCv(Long userId);
}