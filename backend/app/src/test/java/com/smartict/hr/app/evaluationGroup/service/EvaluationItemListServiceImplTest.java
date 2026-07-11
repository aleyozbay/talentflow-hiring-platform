package com.smartict.hr.app.evaluationGroup.service;

import com.smartict.hr.app.evaluationGroup.dto.EvaluationGroupResponseDTO;
import com.smartict.hr.app.evaluationGroup.entity.EvaluationGroup;
import com.smartict.hr.app.evaluationGroup.entity.EvaluationItemList;
import com.smartict.hr.app.evaluationGroup.mapper.EvaluationItemListMapper;
import com.smartict.hr.app.evaluationGroup.repository.EvaluationItemListRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.Mockito;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.context.junit.jupiter.SpringExtension;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class EvaluationItemListServiceImplTest {

    @Mock
    private EvaluationItemListRepository repository;

    @Mock
    private EvaluationItemListMapper mapper;

    @Mock
    private EvaluationGroupService evaluationGroupService;

    @InjectMocks
    private EvaluationItemListServiceImpl service;

    private EvaluationItemList itemList;
    private EvaluationGroup group;

    @BeforeEach
    void setUp() {
        itemList = new EvaluationItemList();
        itemList.setId(1L);
        itemList.setEvaluationGroupId(10L);
        itemList.setEvaluationItemId(20L);

        group = new EvaluationGroup();
        group.setId(10L);
        group.setName("Test Group");
    }

    @Test
    void deleteByEvaluationGroupId_ShouldCallRepository() {
        service.deleteByEvaluationGroupId(10L);

        verify(repository).deleteByEvaluationGroupId(10L);
    }

    @Test
    void deleteByEvaluationItemId_ShouldCallRepository() {
        service.deleteByEvaluationItemId(20L);

        verify(repository).deleteByEvaluationItemId(20L);
    }

    @Test
    void findByEvaluationItemId_ShouldReturnDtoList() {
        when(repository.findByEvaluationItemId(20L)).thenReturn(List.of(itemList));
        when(mapper.toDto(List.of(itemList))).thenReturn(List.of());

        var result = service.findByEvaluationItemId(20L);

        assertNotNull(result);
        verify(repository).findByEvaluationItemId(20L);
        verify(mapper).toDto(List.of(itemList));
    }

    @Test
    void findEvaluationGroupByEvaluationItemId_ShouldReturnGroups() {
        when(repository.findByEvaluationItemId(20L)).thenReturn(List.of(itemList));
        when(evaluationGroupService.findById(10L)).thenReturn(group);

        var result = service.findEvaluationGroupByEvaluationItemId(20L);

        assertNotNull(result);
        assertEquals(1, result.size());
        assertEquals(group, result.get(0));
        verify(repository).findByEvaluationItemId(20L);
        verify(evaluationGroupService).findById(10L);
    }

    @Test
    void findAll_ShouldReturnAllItems() {
        when(repository.findAll()).thenReturn(List.of(itemList));

        var result = service.findAll();

        assertNotNull(result);
        assertEquals(1, result.size());
        assertEquals(itemList, result.get(0));
        verify(repository).findAll();
    }
}