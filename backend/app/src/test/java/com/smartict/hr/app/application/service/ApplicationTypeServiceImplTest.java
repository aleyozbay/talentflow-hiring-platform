package com.smartict.hr.app.application.service;

import com.smartict.hr.app.application.entity.ApplicationType;
import com.smartict.hr.app.application.repository.ApplicationTypeRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ApplicationTypeServiceImplTest {
    @Mock
    private ApplicationTypeRepository applicationTypeRepository;

    @InjectMocks
    private ApplicationTypeServiceImpl applicationTypeServiceImpl;

    @Test
    void shouldFindById() {
        //Arrange
        Long applicationTypeId=1L;
        ApplicationType applicationType=new ApplicationType();
        applicationType.setId(applicationTypeId);
        when(applicationTypeRepository.findById(applicationTypeId)).thenReturn(Optional.of(applicationType));

        //Act
        ApplicationType result=applicationTypeServiceImpl.findById(applicationTypeId);

        //Assert
        assertNotNull(result);
        assertEquals(applicationTypeId,result.getId());
        verify(applicationTypeRepository, times(1)).findById(applicationTypeId);

    }
}