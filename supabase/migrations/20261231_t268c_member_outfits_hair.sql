-- T-268 follow-up: member-only outfits and hairstyles in the dress catalog.
-- Purchases go through dress_buy / dress_save -> private.cr_dress_apply, which already
-- rejects members_only items for non-members unless the item is already owned.
INSERT INTO private.cr_items (slot, item_id, name_zh, gender, price, sort, members_only) VALUES
  ('top','dr_mb_hanfu','粉樱汉服','u',780,40,true),
  ('top','dr_mb_yukata','夏日浴衣','u',680,41,true),
  ('top','dr_mb_school','学院制服','u',620,42,true),
  ('top','dr_mb_sweaterdress','奶油毛衣套装','u',560,43,true),
  ('top','dr_mb_suit','酒红西装套装','u',800,44,true),
  ('top','dr_mb_gown','公主礼服','u',800,45,true),
  ('top','dr_mb_hoodie','慵懒连帽套装','u',520,46,true),
  ('top','dr_mb_sport','活力运动套装','u',580,47,true),
  ('hair','pinkwave','粉色长卷发','u',480,40,true),
  ('hair','silvershort','银色短发','u',360,41,true),
  ('hair','twinbuns','双丸子头','u',420,42,true),
  ('hair','sidepony','侧边马尾','u',380,43,true),
  ('hair','silverbob','银紫波波头','u',400,44,true),
  ('hair','silvercurly','银色卷发','u',460,45,true),
  ('hair','honeybraid','蜂蜜双辫','u',440,46,true),
  ('hair','pinkbob','灰粉波波头','u',320,47,true)
ON CONFLICT (slot, item_id) DO UPDATE SET name_zh = EXCLUDED.name_zh, gender = EXCLUDED.gender, price = EXCLUDED.price, members_only = true;
