package com.smartict.hr.app.mixed.controller;

import com.smartict.hr.app.mixed.service.MixedEntityService;
import com.smartict.hr.common.export.dto.ExportConfigDTO;
import com.smartict.hr.common.export.service.ExportService;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.InputStreamResource;
import org.springframework.core.io.Resource;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.io.ByteArrayInputStream;
import java.io.InputStream;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.List;

@RestController
@RequestMapping("/api/export")
@RequiredArgsConstructor
public class MixedEntityExportController {
    
    private final MixedEntityService mixedEntityService;
    private final ExportService exportService;

    @PostMapping("/pdf/mixedentity/custom")
    public ResponseEntity<Resource> exportPdfCustom(
            @RequestBody ExportConfigDTO config,
            @RequestParam(required = false, defaultValue = "false") boolean preview) {
        
        List<?> data = fetchAllData();
        if (data.isEmpty()) {
            return ResponseEntity.noContent().build();
        }

        ByteArrayInputStream pdfStream = exportService.exportToPdfCustom(
                (List<Object>) data,
                data.get(0).getClass(),
                config.getFieldNames(),
                config.getHeaders());

        return buildResponse(pdfStream, "MixedEntity.pdf", preview, MediaType.APPLICATION_PDF);
    }

    @PostMapping("/excel/mixedentity/custom")
    public ResponseEntity<Resource> exportExcelCustom(
            @RequestBody ExportConfigDTO config,
            @RequestParam(required = false, defaultValue = "false") boolean preview) {
        
        List<?> data = fetchAllData();
        if (data.isEmpty()) {
            return ResponseEntity.noContent().build();
        }

        InputStream excelStream = exportService.exportToExcelCustom(
                (Class<Object>) data.get(0).getClass(),
                (List<Object>) data,
                config.getFieldNames(),
                config.getHeaders(),
                "MixedEntity");

        return buildResponse(excelStream, "MixedEntity.xlsx", preview, 
                MediaType.parseMediaType("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"));
    }

    private List<?> fetchAllData() {
        Pageable pageable = PageRequest.of(0, Integer.MAX_VALUE);
        Page<?> page = mixedEntityService.readAllWithPagination(pageable, null);
        return page.getContent();
    }

    private ResponseEntity<Resource> buildResponse(InputStream stream, String fileName, 
                                                   boolean preview, MediaType mediaType) {
        String dispositionType = preview ? "inline" : "attachment";
        String cd = String.format("%s; filename=\"%s\"; filename*=UTF-8''%s",
                dispositionType,
                fileName,
                URLEncoder.encode(fileName, StandardCharsets.UTF_8));

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, cd)
                .contentType(mediaType)
                .body(new InputStreamResource(stream));
    }
}
