# Repository Guidelines

## Project Structure & Module Organization

This application uses Laravel 12, PHP 8.2+, Filament 5, and Vite with Tailwind CSS 4.

- `app/Models/` contains Eloquent models, and `app/Http/Controllers/` contains controllers.
- `app/Providers/Filament/AdminPanelProvider.php` configures the `/admin` panel. Add Filament resources, pages, and widgets under `app/Filament/Resources/`, `Pages/`, and `Widgets/`, respectively.
- `routes/web.php` defines web routes. `routes/console.php` defines console commands. Application configuration lives in `config/`.
- `database/` contains migrations, factories, and seeders. Blade templates, JavaScript, and CSS live in `resources/`, with generated assets served from `public/`.
- Tests live in `tests/Feature/` and `tests/Unit/`.

## Build, Test, and Development Commands

- `composer setup` installs PHP and Node dependencies, prepares `.env`, generates the application key, runs migrations, and builds assets. Use for initial local setup.
- `composer dev` starts the Laravel server, queue listener, log viewer, and Vite development server.
- `npm run build` compiles production assets. `npm run dev` starts Vite independently.
- `php artisan migrate` applies pending migrations.
- `composer test` clears cached configuration and runs the PHPUnit suite.
- `vendor/bin/pint --test` checks PHP formatting. `vendor/bin/pint` fixes formatting.

## Coding Style & Naming Conventions

Follow `.editorconfig` using four spaces, UTF-8, LF line endings, and final newlines. Use two spaces for YAML, except `compose.yaml`. Follow Laravel conventions and Pint formatting. Use PascalCase for PHP classes, camelCase for methods, and timestamped snake_case migration names. Match namespaces to their directories and use Eloquent conventions for models and relationships.

## Testing Guidelines

Use PHPUnit 11. Place HTTP and application integration tests in `tests/Feature/` and isolated logic tests in `tests/Unit/`. Name files `*Test.php` and methods `test_descriptive_behavior()`. Run `php artisan test --filter=ExampleTest` for targeted tests. Tests use an in-memory SQLite database. Cover changed behavior and regressions. No minimum coverage threshold is configured.

## Commit & Pull Request Guidelines

Git history is unavailable in this checkout. Prefer concise, imperative commit subjects and focused changes. In pull requests, summarize behavior changes, reference related issues, report verification results, and include screenshots for visible interface changes.

## Agent-Specific Instructions

Use `rg` for code searches and `jq` for JSON parsing. Never edit `.git/`, `node_modules/`, `dist/`, or `vendor/` directly. Keep secrets in `.env` and document required settings in `.env.example`.
