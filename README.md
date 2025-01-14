# fgis-arshin-api

API клиент для работы с [ФГИС Аршин](https://fgis.gost.ru/fundmetrology/cm/) - Федеральной государственной информационной системой Росстандарта.

## Установка

```bash
npm install fgis-arshin-api
```

## Использование

### CommonJS
```javascript
const PublicAPI = require('fgis-arshin-api').default;
```

### ES Modules
```javascript
import PublicAPI from 'fgis-arshin-api';
```

### Инициализация клиента

```javascript
const client = new PublicAPI({
    baseURL: 'https://fgis.gost.ru/fundmetrology/cm', // опционально
    chunkSize: 100, // опционально
    maxRetry: 10 // опционально
});
```

### Получение информации о поверке по глобальному идентификатору

```javascript
const result = await client.getVerification('globalId');
```

## Опции

- `baseURL` - базовый URL API (по умолчанию: 'https://fgis.gost.ru/fundmetrology/cm')
- `chunkSize` - размер чанка для пакетных запросов (по умолчанию: 100)
- `maxRetry` - максимальное количество повторных попыток при ошибках (по умолчанию: 10)

## Особенности

- Автоматические повторные попытки при сетевых ошибках
- Поддержка таймаутов
- Экспоненциальная задержка между попытками
- Поддержка CommonJS и ES Modules

## Лицензия

MIT

## Автор

ValyaShmelev