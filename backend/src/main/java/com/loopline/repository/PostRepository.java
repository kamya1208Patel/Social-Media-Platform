package com.loopline.repository;

import java.util.List;
import org.springframework.data.mongodb.repository.MongoRepository;
import com.loopline.model.Post;

public interface PostRepository extends MongoRepository<Post, String> {
    List<Post> findTop50ByOrderByCreatedAtDesc();
    List<Post> findTop50ByAuthorInOrderByCreatedAtDesc(List<String> authors);
    List<Post> findTop50ByAuthorOrderByCreatedAtDesc(String author);
    List<Post> findTop50ByTextContainingIgnoreCaseOrderByCreatedAtDesc(String text);
    long countByAuthor(String author);
}
