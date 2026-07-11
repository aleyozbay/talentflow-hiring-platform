package com.smartict.hr.app.meeting.mapper;

import com.smartict.hr.app.meeting.dto.MeetingRequestDTO;
import com.smartict.hr.app.meeting.dto.MeetingResponseDTO;
import com.smartict.hr.app.meeting.entity.Meeting;
import com.smartict.hr.base.mapper.BaseMapper;
import org.mapstruct.Mapper;

@Mapper(componentModel = "spring")
public interface MeetingMapper extends BaseMapper<Meeting, MeetingRequestDTO, MeetingResponseDTO> {
    // MapStruct bunu zaten otomatik üretecek:
    @Override
    MeetingResponseDTO toDto(Meeting entity);

    Object toResponseDto(Meeting meeting);
}


