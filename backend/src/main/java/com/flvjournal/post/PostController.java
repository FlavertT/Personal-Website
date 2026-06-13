package com.flvjournal.post;

import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/posts")
public class PostController {
    @GetMapping
    public List<Post> findAll() {
        return List.of(
            new Post(1, Post.Category.MODA, "Vestirse también es editar", "Cómo construir un guardarropa con intención y menos ruido.", "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=1500&q=85", true),
            new Post(2, Post.Category.INTERIORES, "Una casa que baja el volumen", "Materiales honestos, luz suave y objetos con historia.", "/media/interior-red-light.webp", false),
            new Post(3, Post.Category.CINE, "Cinco películas para volver a mirar", "Encuadres, silencios y decisiones que envejecen bien.", "/media/sentimental-value-poster.webp", false),
            new Post(4, Post.Category.ESTILO, "Rituales lentos para días rápidos", "Café, papel y una hora sin notificaciones.", "/media/desk-color.webp", false),
            new Post(5, Post.Category.INTERIORES, "El objeto justo, en el lugar justo", "Una defensa de los espacios vividos, imperfectos y personales.", "/media/interior-piano.webp", true),
            new Post(6, Post.Category.MODA, "Texturas para el frío", "Cuero, lana, denim y por qué el tacto también comunica.", "/media/persian-rug.webp", false)
        );
    }
}
