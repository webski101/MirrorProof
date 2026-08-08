drop view if exists product_reliability_summaries;

alter table verification_sessions drop column if exists demo_mode;

delete from products p
where p.slug in (
  'midnight-structure-jacket',
  'coastline-linen-shirt',
  'signal-pattern-tee',
  'meridian-denim-overshirt',
  'ember-cropped-jacket'
)
and not exists (
  select 1 from verification_sessions s where s.product_id = p.id
);

create view product_reliability_summaries as
select p.id as product_id, p.name, count(r.id) as completed_verifications,
  round(avg(r.overall_score),2) as average_overall_score,
  round(avg(r.colour_score),2) as average_colour_score,
  round(avg(r.pattern_score),2) as average_pattern_score,
  round(avg(r.silhouette_score),2) as average_silhouette_score,
  round(avg(r.length_score),2) as average_length_score,
  round(avg(r.person_preservation_score),2) as average_person_preservation_score,
  round(avg(r.analysis_confidence),2) as average_confidence,
  case
    when count(r.id) < 3 then 'Insufficient evidence'
    when avg(r.overall_score) >= 85 and avg(r.analysis_confidence) >= 75 and least(avg(r.colour_score),avg(r.pattern_score),avg(r.silhouette_score),avg(r.length_score),avg(r.person_preservation_score)) >= 70 then 'MirrorProof Verified'
    else 'Review recommended'
  end as badge_status
from products p
left join verification_sessions s on s.product_id = p.id
left join verification_results r on r.session_id = s.id
group by p.id, p.name;
