# Developer similarity

- RepoSim = 0.55 J + 0.45 T (J: Jaccard of topics, T: TF-IDF cosine of name and description)
- When a project has no topics, RepoSim = T
- PM = average of the best matches from A to B and from B to A
- Similarity = 0.65 PM + 0.25 LS + 0.10 AS (LS: languages, AS: months of last push)
- Up to 10 repositories per developer, without forks; README files are not read yet

The score is a ranking index. Weights still need calibration with real profiles.
