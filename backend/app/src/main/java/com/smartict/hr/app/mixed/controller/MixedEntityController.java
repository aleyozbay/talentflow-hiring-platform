package com.smartict.hr.app.mixed.controller;

import com.smartict.hr.app.mixed.dto.MixedEntityResponseDTO;
import com.smartict.hr.app.mixed.dto.MixedEntityFilterDTO;
import com.smartict.hr.app.mixed.service.MixedEntityService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/mixed-entities")
public class MixedEntityController {
    @Autowired
    private MixedEntityService mixedEntityService;

    @GetMapping("/readAllWithPagination")
    public ResponseEntity<Page<MixedEntityResponseDTO>> readAllWithPagination(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            MixedEntityFilterDTO filter) {
        Pageable pageable = PageRequest.of(page, size);
        Page<MixedEntityResponseDTO> result = mixedEntityService.readAllWithPagination(pageable, filter);
        return ResponseEntity.ok(result);
    }
}
