-- Based on Supabase PostGIS documentation example
create or replace function nearby_pois(lat float, lng float, distance_meters integer, category_filter integer default null)
returns table (
  id public.point_of_interests.id%TYPE, 
  title public.point_of_interests.title%TYPE,
  description public.point_of_interests.description%TYPE,
  category_id public.point_of_interests.category_id%TYPE,
  created_at public.point_of_interests.created_at%TYPE,
  lat float, 
  lng float, 
  dist_meters float
)
set search_path = ''
language sql
as $$
  select 
    id, 
    title,
    description,
    category_id,
    created_at,
    postgis.st_y(coordinates::postgis.geometry) as lat, 
    postgis.st_x(coordinates::postgis.geometry) as lng, 
    postgis.st_distance(coordinates, postgis.st_point(lng, lat)::postgis.geography) as dist_meters
  from public.point_of_interests
  where postgis.st_dwithin(coordinates, postgis.st_point(lng, lat)::postgis.geography, distance_meters)
    and (category_filter is null or category_id = category_filter)
  order by coordinates operator(postgis.<->) postgis.st_point(lng, lat)::postgis.geography;
$$;

-- Grant execute permission
grant execute on function nearby_pois to anon, authenticated;