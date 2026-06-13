package com.flvjournal.post;

public record Post(
        long id,
        Category category,
        String title,
        String excerpt,
        String imageUrl,
        boolean featured
) {
    public enum Category { MODA, CINE, INTERIORES, ESTILO }
}
