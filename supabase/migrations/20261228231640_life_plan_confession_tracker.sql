-- "Confissão" in the life plan is done when public.confessions has the day, like the Mass.
alter table public.life_plan_practices
  drop constraint life_plan_practices_tracker_check,
  add constraint life_plan_practices_tracker_check check (tracker in ('mass', 'confession'));
