package com.smartict.hr.uploadfile.dto;

import com.smartict.hr.base.dto.ResponseDTO;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class UploadFileResponseDTO extends ResponseDTO {
    private String message;
    private String filename;
    private String filePath;
}
