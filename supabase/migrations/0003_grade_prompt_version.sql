-- 0003: sınıf düzeyi ve prompt sürümü.
alter table assignments add column if not exists grade text;
alter table events add column if not exists prompt_version text;
