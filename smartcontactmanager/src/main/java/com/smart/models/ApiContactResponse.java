package com.smart.models;

public record ApiContactResponse(
        int id,
        String contactName,
        String secondName,
        String phone,
        String work,
        String description,
        String tags,
        boolean favorite) {
    public static ApiContactResponse from(Contact contact) {
        return new ApiContactResponse(
                contact.getcId(),
                contact.getContactName(),
                contact.getSecondName(),
                contact.getPhone(),
                contact.getWork(),
                contact.getDescription(),
                contact.getTags(),
                contact.isFavorite());
    }
}
