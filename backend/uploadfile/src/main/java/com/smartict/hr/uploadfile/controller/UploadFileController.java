package com.smartict.hr.uploadfile.controller;

import com.smartict.hr.uploadfile.dto.UploadFileRequestDTO;
import com.smartict.hr.uploadfile.dto.UploadFileResponseDTO;
import com.smartict.hr.uploadfile.model.UploadedFile;
import com.smartict.hr.uploadfile.service.UploadFileService;
import com.smartict.hr.base.controller.BaseController;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;

@RestController
@RequestMapping("/api/uploadFile")
public class UploadFileController extends BaseController<UploadFileRequestDTO, UploadFileResponseDTO> {

    private final UploadFileService uploadFileService;

    public UploadFileController(UploadFileService uploadFileService) {
        super(uploadFileService);
        this.uploadFileService = uploadFileService;
    }

    //id'si gönderilen adayın cv'sini sisteme kaydeder.
    @PostMapping("/upload/{id}")
    public ResponseEntity<UploadFileResponseDTO> upload(@PathVariable Long id,@RequestParam("file") MultipartFile file) {
        System.out.println("ÇALIŞTI");
        return ResponseEntity.ok(uploadFileService.upload(id,file));
    }

    // 🔹 Test için GET endpoint
    @GetMapping("/ping")
    public ResponseEntity<String> ping() {
        return ResponseEntity.ok("UploadFile Controller çalışıyor!");
    }

    //id'si gönderilen kullanıcının cv'sini döndürür
    @GetMapping("/view/{userId}")
    public ResponseEntity<?> viewFile(@PathVariable Long userId) {
        List<UploadedFile> uploadedFiles = uploadFileService.uploadFiles();
        UploadedFile uploadedFile = null;
        for(int i=0;i<uploadedFiles.size();i++) {
            if (userId != null && userId.equals(uploadedFiles.get(i).getUserId())) {
                uploadedFile = uploadedFiles.get(i);
                break;
            }
        }

        if (uploadedFile == null || uploadedFile.getFilePath() == null || uploadedFile.getFilePath().isEmpty()) {
            return ResponseEntity.noContent().build();
        }

        try {
            Path filePath = Paths.get(uploadedFile.getFilePath());
            byte[] fileBytes = Files.readAllBytes(filePath);
            String contentType = Files.probeContentType(filePath);

            return ResponseEntity
                    .ok()
                    .header("Content-Type", contentType != null ? contentType : "application/pdf") // PDF gibi düşün
                    .header("Content-Disposition", "inline; filename=\"" + filePath.getFileName().toString() + "\"")
                    .body(fileBytes);
        } catch (IOException e) {
            return ResponseEntity.internalServerError().body("Dosya okunamadı.");
        }
    }

    //id'si verilen adayın cv'sini indirmek için kullanılan metod
    @GetMapping("/download/{userId}")
    public ResponseEntity<?> downloadFile(@PathVariable Long userId) {
        UploadedFile uploadedFile = uploadFileService.findByUserId(userId);

        if (uploadedFile == null || uploadedFile.getFilePath() == null || uploadedFile.getFilePath().isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        try {
            Path filePath = Paths.get(uploadedFile.getFilePath());
            byte[] fileBytes = Files.readAllBytes(filePath);
            String contentType = Files.probeContentType(filePath);

            return ResponseEntity
                    .ok()
                    .header("Content-Disposition", "attachment; filename=\"" + filePath.getFileName().toString() + "\"")
                    .header("Content-Type", contentType != null ? contentType : "application/octet-stream")
                    .body(fileBytes);
        } catch (IOException e) {
            return ResponseEntity.internalServerError().body("Dosya indirilemedi.");
        }
    }


    @DeleteMapping("/deleteCv/{userId}")
    public ResponseEntity<String> deleteFile(@PathVariable Long userId) {
        return uploadFileService.deleteCv(userId);
    }
}
