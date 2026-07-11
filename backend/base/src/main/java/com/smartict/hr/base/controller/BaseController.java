package com.smartict.hr.base.controller;

import com.smartict.hr.base.dto.RequestDTO;
import com.smartict.hr.base.dto.ResponseDTO;
import com.smartict.hr.base.service.BaseService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;


public abstract class BaseController<REQ extends RequestDTO, RES extends ResponseDTO> {

    protected final BaseService<REQ, RES> service;

    public BaseController(BaseService<REQ, RES> service) {
        this.service = service;
    }

    @GetMapping("/readAll")
    public List<RES> read() {
        return service.read();
    }

    @GetMapping("/read/{id}")
    public RES read(@PathVariable Long id) {
        return service.read(id);
    }

    @PostMapping("/create")
    public RES create(@RequestBody REQ entity) {
        return service.create(entity);
    }

    @PutMapping("/update")
    public RES update(@RequestBody REQ dto) {
        return service.update(dto);
    }

    @DeleteMapping("/archive")
    public ResponseEntity<String> archive(@RequestParam Long id) {
        service.softDelete(id);
        return ResponseEntity.ok("Entity soft-deleted");
    }

    @DeleteMapping("/delete/{id}")
    public ResponseEntity<String> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.ok("Entity hard-deleted");
    }
}