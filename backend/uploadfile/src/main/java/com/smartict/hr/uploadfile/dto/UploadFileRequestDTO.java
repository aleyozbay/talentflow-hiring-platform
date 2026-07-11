package com.smartict.hr.uploadfile.dto;

import com.smartict.hr.base.dto.RequestDTO;
import lombok.Data;
import org.springframework.web.multipart.MultipartFile;

@Data
public class UploadFileRequestDTO extends RequestDTO {
    private Long id;
    private MultipartFile file;
}