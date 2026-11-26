package com.loopline.repository;

import java.util.List;
import org.springframework.data.mongodb.repository.MongoRepository;
import com.loopline.model.Follow;

public interface FollowRepository extends MongoRepository<Follow, String> {
    List<Follow> findByFollower(String handle);
    long countByFollower(String handle);
    long countByFollowed(String handle);
}
