<?php

declare(strict_types=1);

require_once dirname(__DIR__) . '/app/bootstrap.php';

/*
|-------------------------------------------------------------------------- 
| Pemeriksaan sesi
|-------------------------------------------------------------------------- 
*/

if (is_logged_in()) {
    $currentUser = current_user();

    if (($currentUser['role'] ?? '') === 'admin') {
        redirect('/admin/');
    }

    if (($currentUser['role'] ?? '') === 'warung') {
        $stmt = database()->prepare(
            'SELECT
                m.id,
                m.is_active AS mitra_is_active,
                s.id AS store_id,
                s.is_active AS store_is_active
             FROM mitra m
             INNER JOIN stores s ON s.mitra_id = m.id
             WHERE m.id = :mitra_id
             LIMIT 1'
        );

        $stmt->execute([
            'mitra_id' => (int) $currentUser['id'],
        ]);

        $account = $stmt->fetch();

        if (
            $account
            && (bool) $account['mitra_is_active']
            && (bool) $account['store_is_active']
        ) {
            redirect('/warung/dashboard.php');
        }

        logout_user();

        flash(
            'error',
            'Akun mitra tidak aktif atau profil warung tidak tersedia.'
        );

        redirect('/warung/login.php');
    }

    logout_user();
}

/*
|-------------------------------------------------------------------------- 
| Login mitra menggunakan email
|-------------------------------------------------------------------------- 
*/

$error = flash('error');

if (request_is_post()) {
    verify_csrf();

    $email = strtolower(trim(
        (string) ($_POST['email'] ?? '')
    ));

    $password = (string) ($_POST['password'] ?? '');

    if (
        $email === ''
        || $password === ''
        || !filter_var($email, FILTER_VALIDATE_EMAIL)
    ) {
        $error = 'Email atau kata sandi tidak sesuai.';
    } elseif (
        strlen($email) > 191
        || strlen($password) > 4096
    ) {
        $error = 'Email atau kata sandi tidak valid.';
    } else {
        $stmt = database()->prepare(
            'SELECT
                m.id,
                m.username,
                m.email,
                m.password_hash,
                m.is_active AS mitra_is_active,
                s.id AS store_id,
                s.is_active AS store_is_active
             FROM mitra m
             LEFT JOIN stores s ON s.mitra_id = m.id
             WHERE m.email = :email
             LIMIT 1'
        );

        $stmt->execute([
            'email' => $email,
        ]);

        $mitra = $stmt->fetch();

        $validAccount = (
            $mitra
            && (bool) $mitra['mitra_is_active']
            && $mitra['store_id'] !== null
            && (bool) $mitra['store_is_active']
            && password_verify(
                $password,
                (string) $mitra['password_hash']
            )
        );

        if ($validAccount) {
            login_user([
                'id' => (int) $mitra['id'],
                'name' => (string) $mitra['username'],
                'email' => (string) $mitra['email'],
                'role' => 'warung',
            ]);

            if (($_POST['remember_me'] ?? '') === '1') {
                remember_create(
                    (int) $mitra['id'],
                    (string) $mitra['password_hash']
                );
            }

            redirect('/warung/dashboard.php');
        }

        $error = 'Email atau kata sandi tidak sesuai.';
    }
}

?>

<!doctype html>
<html lang="id">
<head>
    <meta charset="utf-8">

    <meta
        name="viewport"
        content="width=device-width, initial-scale=1"
    >

    <meta name="theme-color" content="#176b45">

    <title>Login Warung — Pesan Ajah</title>

    <link
        rel="icon"
        type="image/webp"
        href="/assets/images/logo.webp"
    >

    <link
        rel="stylesheet"
        href="/assets/css/style.css"
    >

    <style>
        .auth-page {
            min-height: 100vh;
            display: grid;
            place-items: center;
            padding: 24px;
            background: #f5f8f6;
        }

        .auth-card {
            width: 100%;
            max-width: 420px;
            padding: 28px;
            border: 1px solid #e5eae7;
            border-radius: 20px;
            background: #fff;
        }

        .auth-brand {
            display: inline-block;
            margin-bottom: 16px;
        }

        .auth-card h1 {
            margin-bottom: 8px;
        }

        .auth-card form {
            display: grid;
            gap: 16px;
            margin-top: 24px;
        }

        .auth-field {
            display: grid;
            gap: 8px;
        }

        .auth-field input {
            width: 100%;
            min-height: 46px;
            padding: 12px;
            border: 1px solid #d8e0db;
            border-radius: 10px;
            font: inherit;
        }
        
        .auth-remember {
            display: flex;
            align-items: center;
            gap: 9px;
        
            color: #526158;
            font-size: 13px;
        
            cursor: pointer;
        }
        
        .auth-remember input {
            width: 17px;
            height: 17px;
            flex: 0 0 auto;
        
            accent-color: #176b45;
            cursor: pointer;
        }

        .auth-card button {
            width: 100%;
        }

        .auth-error {
            padding: 12px;
            border-radius: 10px;
            color: #a32323;
            background: #fff0f0;
        }

        .auth-footer {
            margin-top: 20px;
            text-align: center;
        }
    </style>
</head>

<body>
    <main class="auth-page">
        <section class="auth-card">
            <a class="auth-brand" href="/">
                <img
                    src="/assets/images/logo.webp"
                    width="48"
                    height="48"
                    alt="Pesan Ajah"
                >
            </a>

            <h1>Login warung</h1>

            <p class="muted">
                Masuk menggunakan akun yang diberikan admin.
            </p>

            <?php if ($error !== null): ?>
                <p class="auth-error" role="alert">
                    <?= e($error) ?>
                </p>
            <?php endif; ?>

            <form
                method="post"
                action="/warung/login.php"
            >
                <?= csrf_field() ?>

                <label class="auth-field">
                    <span>Email</span>
                
                    <input
                        type="email"
                        name="email"
                        autocomplete="email"
                        maxlength="191"
                        autocapitalize="none"
                        required
                    >
                </label>

                <label class="auth-field">
                    <span>Kata sandi</span>

                    <input
                        type="password"
                        name="password"
                        autocomplete="current-password"
                        maxlength="4096"
                        required
                    >
                </label>
                
                <label class="auth-remember">
                    <input
                        type="checkbox"
                        name="remember_me"
                        value="1"
                    >
                
                    <span>Ingat Saya</span>
                </label>

                <button
                    class="button button-primary"
                    type="submit"
                >
                    Masuk ke dashboard
                </button>
            </form>

            <div class="auth-footer">
                <p class="muted">
                    Belum memiliki akun?
                </p>

                <p>
                    Hubungi administrator Pesan Ajah untuk
                    mendapatkan akun warung.
                </p>

                <a href="/">
                    Kembali ke marketplace
                </a>
            </div>
        </section>
    </main>
</body>
</html>