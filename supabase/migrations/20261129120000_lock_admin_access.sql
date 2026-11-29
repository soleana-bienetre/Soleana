-- L'admin passe désormais par la fonction serveur : la clé publique n'a plus
-- besoin d'écrire (hors formulaires publics) ni de lire les demandes des clients.
-- Conservé : insert contacts / gift_card_requests / cta_clicks, lecture des contenus publiés.
drop policy if exists blog_articles_insert on public.blog_articles;
drop policy if exists blog_articles_update on public.blog_articles;
drop policy if exists blog_articles_delete on public.blog_articles;
drop policy if exists reviews_insert on public.reviews;
drop policy if exists reviews_update on public.reviews;
drop policy if exists reviews_delete on public.reviews;
drop policy if exists gift_cards_insert on public.gift_cards;
drop policy if exists gift_cards_update on public.gift_cards;
drop policy if exists gift_cards_delete on public.gift_cards;
drop policy if exists gift_card_requests_select on public.gift_card_requests;
drop policy if exists gift_card_requests_update on public.gift_card_requests;
drop policy if exists gift_card_requests_delete on public.gift_card_requests;
drop policy if exists anon_select_cta_clicks on public.cta_clicks;
drop policy if exists write_site_images_insert on public.site_images;
drop policy if exists write_site_images_update on public.site_images;

-- Stockage : les buckets restent publics (les images s'affichent), mais plus
-- personne ne peut lister, envoyer ou remplacer un fichier avec la clé publique.
drop policy if exists blog_images_insert on storage.objects;
drop policy if exists blog_images_update on storage.objects;
drop policy if exists blog_images_select on storage.objects;
drop policy if exists site_images_storage_insert on storage.objects;
drop policy if exists site_images_storage_update on storage.objects;
drop policy if exists site_images_storage_select on storage.objects;
