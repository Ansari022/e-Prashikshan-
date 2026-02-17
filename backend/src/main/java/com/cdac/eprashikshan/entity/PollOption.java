package com.cdac.eprashikshan.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.Data;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "poll_options")
@Data
public class PollOption {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String optionText; // e.g., "Yes", "No", "Option A"

    @ManyToOne
    @JoinColumn(name = "post_id")
    @JsonIgnore
    private Post post;

    // Tracks WHO voted for this option
    @ManyToMany
    @JoinTable(
            name = "poll_votes",
            joinColumns = @JoinColumn(name = "poll_option_id"),
            inverseJoinColumns = @JoinColumn(name = "user_id")
    )
    private List<User> votes = new ArrayList<>();
}