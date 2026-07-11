package com.smartict.hr.base.service;


import com.smartict.hr.base.dto.BaseFilterDTO;
import com.smartict.hr.base.dto.PaginationRequestDTO;
import com.smartict.hr.base.dto.RequestDTO;
import com.smartict.hr.base.dto.ResponseDTO;
import org.springframework.data.domain.Page;


import java.util.List;

public interface BaseService<REQ extends RequestDTO, RES extends ResponseDTO> {
    RES create(REQ dto);
    RES update(REQ dto);
    boolean softDelete(Long id);
    boolean delete(Long id);
    RES read(Long id);
    List<RES> read();
    Page<RES> findAll(PaginationRequestDTO paginationRequest);
    Page<RES> findAll(BaseFilterDTO filterDTO, PaginationRequestDTO paginationRequest);
    List<RES> readByIds(List<Long> ids);
    /**
     * Export işlemleri için kullanılacak, override edilebilir.
     */
    default List<RES> readForExport() {
        return read();
    }
}

