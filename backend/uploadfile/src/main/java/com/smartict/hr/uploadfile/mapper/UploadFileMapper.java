package com.smartict.hr.uploadfile.mapper;


import com.smartict.hr.uploadfile.dto.UploadFileRequestDTO;
import com.smartict.hr.uploadfile.dto.UploadFileResponseDTO;
import com.smartict.hr.uploadfile.model.UploadedFile;
import com.smartict.hr.base.mapper.BaseMapper;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class UploadFileMapper implements BaseMapper<UploadedFile, UploadFileRequestDTO, UploadFileResponseDTO> {

    @Override
    public UploadFileResponseDTO toDto(UploadedFile entity) {
        return null;
    }

    @Override
    public UploadedFile toEntity(UploadFileRequestDTO dto) {
        return UploadedFile.builder()
                .filePath("uploads/" + (dto.getFile() != null ? dto.getFile().getOriginalFilename() : "unknown"))
                .build();
    }

    @Override
    public List<UploadFileResponseDTO> toDto(List<UploadedFile> entity) {
        return null;
    }

    @Override
    public List<UploadedFile> toEntity(List<UploadFileRequestDTO> dto) {
        return null;
    }

    @Override
    public void updateEntityFromDto(UploadFileRequestDTO dto, UploadedFile entity) {

    }

}