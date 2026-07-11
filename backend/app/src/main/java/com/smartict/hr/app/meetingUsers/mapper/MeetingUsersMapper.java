package com.smartict.hr.app.meetingUsers.mapper;

import com.smartict.hr.app.meetingUsers.dto.MeetingUsersRequestDTO;
import com.smartict.hr.app.meetingUsers.dto.MeetingUsersResponseDTO;
import com.smartict.hr.app.meetingUsers.entity.MeetingUsers;
import com.smartict.hr.app.security.entity.User;
import com.smartict.hr.base.mapper.BaseMapper;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface MeetingUsersMapper extends BaseMapper<MeetingUsers, MeetingUsersRequestDTO, MeetingUsersResponseDTO> {

    @Override
    @Mapping(source = "user.id", target = "userId")
    @Mapping(source = "user.username", target = "userName")
    @Mapping(source = "user.role", target = "role")
    @Mapping(source = "meeting.id", target = "meetingId")
    MeetingUsersResponseDTO toDto(MeetingUsers entity);
}