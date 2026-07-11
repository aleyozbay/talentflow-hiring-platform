package com.smartict.hr.app.application.service;

import com.smartict.hr.app.application.dto.ApplicationTypeRequestDTO;
import com.smartict.hr.app.application.dto.ApplicationTypeResponseDTO;
import com.smartict.hr.app.application.entity.ApplicationType;
import com.smartict.hr.app.application.exception.DuplicateApplicationTypeException;
import com.smartict.hr.app.application.mapper.ApplicationTypeMapper;
import com.smartict.hr.app.application.repository.ApplicationTypeRepository;
import com.smartict.hr.app.application.repository.ApplicationRepository;
import com.smartict.hr.base.service.BaseServiceImpl;
import org.springframework.stereotype.Service;

@Service("applicationtype")
public class ApplicationTypeServiceImpl extends BaseServiceImpl<ApplicationType,ApplicationTypeRequestDTO, ApplicationTypeResponseDTO> {
    private final ApplicationTypeRepository applicationTypeRepository;
    private final ApplicationRepository applicationRepository;


    public ApplicationTypeServiceImpl(
            ApplicationTypeRepository applicationTypeRepository,
            ApplicationTypeMapper applicationTypeMapper,
            ApplicationRepository applicationRepository) {

        super(applicationTypeRepository, applicationTypeMapper);
        this.applicationTypeRepository = applicationTypeRepository;
        this.applicationRepository = applicationRepository;
    }
    
    //Id kullanarak Application'ı bulan metod
    public ApplicationType findById(long id){
        return applicationTypeRepository.findById(id).orElse(null);
    }

    @Override
    public ApplicationTypeResponseDTO create(ApplicationTypeRequestDTO dto) {
        if (applicationTypeRepository.existsByTypeName(dto.getTypeName().trim().toLowerCase())) {
            throw new DuplicateApplicationTypeException("Bu isimde bir ApplicationType zaten mevcut.");
        }
        return super.create(dto);
    }
    public boolean deleteControl(Long typeId) {
        boolean used =
                !applicationRepository
                        .findByApplicationType(typeId).isEmpty();
        return !used;
    }
    @Override
    public boolean delete(Long id) {

        if (!deleteControl(id)) {
            throw new RuntimeException("Application Type is in use");
        }

        return super.delete(id);
    }
}