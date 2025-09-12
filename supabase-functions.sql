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

-- Create RPC function to get POIs with lat/lng extracted
create or replace function get_pois_with_coords(category_filter integer default null)
returns table (
  id integer,
  title text,
  description text,
  category_id integer,
  created_at timestamp with time zone,
  coordinates text,
  lat float,
  lng float
)
set search_path = ''
language sql
as $$
  select 
    poi.id,
    poi.title,
    poi.description,
    poi.category_id,
    poi.created_at,
    postgis.st_astext(poi.coordinates::postgis.geometry) as coordinates,
    postgis.st_y(poi.coordinates::postgis.geometry) as lat,
    postgis.st_x(poi.coordinates::postgis.geometry) as lng
  from public.point_of_interests poi
  where (category_filter is null or poi.category_id = category_filter)
  order by poi.created_at desc;
$$;

-- Grant execute permission
grant execute on function get_pois_with_coords to anon, authenticated;

-- Create RPC function to search POIs by title
create or replace function search_pois_by_title(search_title text, category_filter integer default null)
returns table (
  id integer,
  title text,
  description text,
  category_id integer,
  created_at timestamp with time zone,
  coordinates text,
  lat float,
  lng float
)
set search_path = ''
language sql
as $$
  select 
    poi.id,
    poi.title,
    poi.description,
    poi.category_id,
    poi.created_at,
    postgis.st_astext(poi.coordinates::postgis.geometry) as coordinates,
    postgis.st_y(poi.coordinates::postgis.geometry) as lat,
    postgis.st_x(poi.coordinates::postgis.geometry) as lng
  from public.point_of_interests poi
  where poi.title ilike '%' || search_title || '%'
    and (category_filter is null or poi.category_id = category_filter)
  order by poi.created_at desc;
$$;

-- Grant execute permission
grant execute on function search_pois_by_title to anon, authenticated;