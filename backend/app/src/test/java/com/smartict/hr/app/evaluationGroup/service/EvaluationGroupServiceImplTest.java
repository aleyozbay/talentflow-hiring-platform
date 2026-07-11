package com.smartict.hr.app.evaluationGroup.service;

import com.smartict.hr.app.evaluation.dto.EvaluationItemResponse;
import com.smartict.hr.app.evaluation.entity.EvaluationItem;
import com.smartict.hr.app.evaluation.service.EvaluationItemResultServiceImpl;
import com.smartict.hr.app.evaluation.service.EvaluationItemServiceImpl;
import com.smartict.hr.app.evaluationGroup.dto.EvaluationGroupRequestDTO;
import com.smartict.hr.app.evaluationGroup.dto.EvaluationGroupResponseDTO;
import com.smartict.hr.app.evaluationGroup.entity.EvaluationGroup;
import com.smartict.hr.app.evaluationGroup.entity.EvaluationItemList;
import com.smartict.hr.app.evaluationGroup.mapper.EvaluationGroupMapper;
import com.smartict.hr.app.evaluationGroup.repository.EvaluationGroupRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class EvaluationGroupServiceImplTest {
    @Mock
    private EvaluationGroupRepository repository;
    @Mock
    private EvaluationGroupMapper mapper;
    @Mock
    private EvaluationItemListService evaluationGroupListService;
    @Mock
    private EvaluationItemResultServiceImpl evaluationItemResultService;
    @Mock
    private EvaluationItemServiceImpl evaluationItemService;

    @InjectMocks
    private EvaluationGroupServiceImpl service;

    private EvaluationGroup group;
    private EvaluationGroupRequestDTO groupRequestDTO;

    @BeforeEach
    void setUp() {
        group = new EvaluationGroup();
        group.setId(1L);
        group.setName("Test Group");

        groupRequestDTO = new EvaluationGroupRequestDTO();
        groupRequestDTO.setName("Test Group");
    }

    @Test
    void delete_ShouldReturnTrue_WhenEntityExists() {
        when(repository.findByIdAndIsDeletedFalse(1L)).thenReturn(Optional.of(group));

        boolean deleted = service.delete(1L);

        assertTrue(deleted);
        verify(evaluationGroupListService).deleteByEvaluationGroupId(1L);
        verify(repository).delete(group);
    }

    @Test
    void delete_ShouldReturnFalse_WhenEntityDoesNotExist() {
        when(repository.findByIdAndIsDeletedFalse(2L)).thenReturn(Optional.empty());

        boolean deleted = service.delete(2L);

        assertFalse(deleted);
        verify(evaluationGroupListService, never()).deleteByEvaluationGroupId(anyLong());
        verify(repository, never()).delete(any());
    }

    @Test
    void findById_ShouldReturnEntity_WhenFound() {
        when(repository.findById(1L)).thenReturn(Optional.of(group));

        EvaluationGroup found = service.findById(1L);

        assertEquals(group, found);
    }

    @Test
    void findById_ShouldThrow_WhenNotFound() {
        when(repository.findById(2L)).thenReturn(Optional.empty());

        RuntimeException exception = assertThrows(RuntimeException.class, () -> service.findById(2L));
        assertEquals("EvaluationGroup not found with ID: 2", exception.getMessage());
    }

    @Test
    void create_ShouldReturnDto_WhenNameNotExists() {
        when(repository.findByNameIgnoreCase("test group")).thenReturn(null);
        EvaluationGroup entity = new EvaluationGroup();
        when(mapper.toEntity(groupRequestDTO)).thenReturn(entity);
        EvaluationGroupResponseDTO dto = new EvaluationGroupResponseDTO();
        when(mapper.toDto(entity)).thenReturn(dto);
        when(repository.save(entity)).thenReturn(entity);

        EvaluationGroupResponseDTO response = service.create(groupRequestDTO);

        assertEquals(dto, response);
        verify(repository).save(entity);
    }

    @Test
    void create_ShouldThrow_WhenNameAlreadyExists() {
        when(repository.findByNameIgnoreCase("test group")).thenReturn(group);

        RuntimeException exception = assertThrows(RuntimeException.class, () -> service.create(groupRequestDTO));
        assertEquals("Already exists", exception.getMessage());
        verify(repository, never()).save(any());
    }

    @Test
    void readUnassignedEvaItemByGroupId_ShouldReturnUnassignedItems() {
        Long groupId = 1L;
        Long candidateId = 100L;

        // Mock EvaluationItemList
        EvaluationItemList itemList = new EvaluationItemList();
        itemList.setEvaluationGroupId(groupId);
        itemList.setEvaluationItemId(10L);

        when(evaluationGroupListService.findAll()).thenReturn(List.of(itemList));

        // Mock candidate results
        when(evaluationItemResultService.findByCandidateIdAsEntity(candidateId)).thenReturn(List.of());

        // Mock EvaluationItem
        EvaluationItem item = new EvaluationItem();
        item.setId(10L);
        item.setTitle("Item 10");
        item.setMaxScore(50);

        when(evaluationItemService.findById(10L)).thenReturn(item);

        // Mock EvaluationGroup lookup
        when(repository.findById(groupId)).thenReturn(Optional.of(group));

        List<EvaluationItemResponse> responses = service.readUnassignedEvaItemByGroupId(groupId, candidateId);

        assertEquals(1, responses.size());
        assertEquals("Item 10", responses.get(0).getTitle());
        assertEquals(50, responses.get(0).getMaxScore());
        assertEquals(1, responses.get(0).getEvaluationGroups().size());
        assertEquals(group.getName(), responses.get(0).getEvaluationGroups().get(0).getName());
    }

    @Test
    void readUnassignedEvaItemByGroupId_ShouldSkipAssignedItems() {
        Long groupId = 1L;
        Long candidateId = 100L;

        EvaluationItemList itemList = new EvaluationItemList();
        itemList.setEvaluationGroupId(groupId);
        itemList.setEvaluationItemId(10L);

        when(evaluationGroupListService.findAll()).thenReturn(List.of(itemList));

        EvaluationItem assignedItem = new EvaluationItem();
        assignedItem.setId(10L);

        when(evaluationItemResultService.findByCandidateIdAsEntity(candidateId))
                .thenReturn(List.of(new com.smartict.hr.app.evaluation.entity.EvaluationItemResult() {{
                    setEvaluationItem(assignedItem);
                }}));

        List<EvaluationItemResponse> responses = service.readUnassignedEvaItemByGroupId(groupId, candidateId);

        assertTrue(responses.isEmpty());
        verify(evaluationItemService, never()).findById(anyLong());
    }



}