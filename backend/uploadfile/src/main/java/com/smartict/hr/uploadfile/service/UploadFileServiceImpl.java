package com.smartict.hr.uploadfile.service;

import com.smartict.hr.uploadfile.dto.UploadFileRequestDTO;
import com.smartict.hr.uploadfile.dto.UploadFileResponseDTO;
import com.smartict.hr.uploadfile.mapper.UploadFileMapper;
import com.smartict.hr.uploadfile.model.UploadedFile;
import com.smartict.hr.uploadfile.repository.UploadedFileRepository;
import com.smartict.hr.base.service.BaseServiceImpl;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;

@Service
public class UploadFileServiceImpl extends BaseServiceImpl<
        UploadedFile, UploadFileRequestDTO, UploadFileResponseDTO>
        implements UploadFileService {

    private final UploadedFileRepository uploadedFileRepository;
    private final UploadFileMapper uploadFileMapper;
    private final FileUploadServiceSaveDB fileUploadServiceSaveDB;

    private static final String UPLOAD_DIR = "uploads/";

    public UploadFileServiceImpl(UploadedFileRepository uploadedFileRepository,
                                 UploadFileMapper uploadFileMapper, FileUploadServiceSaveDB fileUploadServiceSaveDB) {
        super(uploadedFileRepository, uploadFileMapper);
        this.uploadedFileRepository = uploadedFileRepository;
        this.uploadFileMapper = uploadFileMapper;
        this.fileUploadServiceSaveDB = fileUploadServiceSaveDB;
    }

    //Kullanıcının cv yüklemesi için kullanılır
    @Override
    public UploadFileResponseDTO upload(Long id, MultipartFile file) {
        try {
            if (file.isEmpty()) {
                UploadedFile emptyFile = UploadedFile.builder()
                        .userId(id)
                        .filePath("")
                        .build();
                return uploadFileMapper.toDto(emptyFile);
            }

            Path uploadPath = Paths.get(UPLOAD_DIR);
            if (!Files.exists(uploadPath)) {
                Files.createDirectories(uploadPath);
            }

            Path filePath = uploadPath.resolve(file.getOriginalFilename());
            Files.write(filePath, file.getBytes());

            UploadedFile uploadedFile = UploadedFile.builder()
                    .userId(id)
                    .filePath(filePath.toString())
                    .build();

            uploadedFileRepository.save(uploadedFile);

            fileUploadServiceSaveDB.saveDB(id, filePath.toString());

            return uploadFileMapper.toDto(uploadedFile);

        } catch (IOException e) {
            UploadedFile failedFile = UploadedFile.builder()
                    .filePath("")
                    .build();
            return uploadFileMapper.toDto(failedFile);
        }
    }

    //Kullanıcı id'si kullanarak ilgili cv'yi döndürür
    @Override
    public UploadedFile findByUserId(Long userId) {
        return  uploadedFileRepository.findById(userId)
                .orElseThrow(() -> new EntityNotFoundException("ID " + userId + " dosya (cv) bulunamadı"));
    }

    //Tüm kayıtlı cv'leri döndürür.
    @Override
    public List<UploadedFile> uploadFiles() {
        return uploadedFileRepository.findAll();
    }


    public ResponseEntity<String> deleteCv(Long userId) {

        String filePath = fileUploadServiceSaveDB.findUrlByCandidateId(userId);

        try {
            if (filePath != null && !filePath.isBlank()) {
                Path path = Paths.get(filePath);
                if (Files.exists(path)) {
                    Files.delete(path); // Diskten sil
                }
            }
            fileUploadServiceSaveDB.deleteCvUrlFromCandidateId(userId);
            return ResponseEntity.ok("Dosya Başarıyla Silindi");

        } catch (IOException e) {
            throw new RuntimeException("Dosya silinemedi: " + filePath, e);
        }
    }

}
