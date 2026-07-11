package com.smartict.hr.app.mixed.service;

import com.smartict.hr.app.mixed.dto.MixedEntityFilterDTO;
import com.smartict.hr.app.mixed.dto.MixedEntityResponseDTO;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface MixedEntityService {
    Page<MixedEntityResponseDTO> readAllWithPagination(Pageable pageable, MixedEntityFilterDTO filter);
}
