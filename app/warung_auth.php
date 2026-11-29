<?php

declare(strict_types=1);

/**
 * Memastikan pengguna yang mengakses dashboard adalah
 * pemilik warung yang sudah login dan masih aktif.
 *
 * Mengembalikan informasi warung milik pengguna tersebut.
 */

function require_store_owner(): array
{
    $user = auth_user();

    if ($user === null) {
        redirect('/warung/login.php');
    }

    if (($user['role'] ?? '') !== 'warung') {
        http_response_code(403);

        exit('Anda tidak memiliki izin mengakses halaman warung.');
    }

    $stmt = database()->prepare(
        'SELECT
            m.id AS mitra_id,
            m.username,
            m.email,
            m.is_active AS mitra_is_active,

            s.id AS store_id,
            s.name,
            s.slug,
            s.owner_name,
            s.phone,
            s.address,
            s.description,
            s.icon_image,
            s.is_open,
            s.free_delivery,
            s.is_active AS store_is_active

        FROM mitra m

        INNER JOIN stores s
            ON s.mitra_id = m.id

        WHERE m.id = :mitra_id

        LIMIT 1'
    );

    $stmt->execute([
        'mitra_id' => (int) $user['id'],
    ]);

    $store = $stmt->fetch();

    if (
        !$store
        || !(bool) $store['mitra_is_active']
        || !(bool) $store['store_is_active']
    ) {
        logout_user();

        redirect('/warung/login.php');
    }

    return $store;
}
