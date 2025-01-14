import axios from 'axios';
import axiosRetry from 'axios-retry';

class PublicAPI {
    constructor(options = {}) {
        this.baseURL = options.baseURL || 'https://fgis.gost.ru/fundmetrology/cm';
        this.chunkSize = options.chunkSize || 100;
        this.maxRetry = options.maxRetry || 10;
        this.timeout = 5000;

        this.client = axios.create({
            baseURL: this.baseURL,
            timeout: this.timeout
        });

        // Настраиваем retry логику
        axiosRetry(this.client, { 
            retries: this.maxRetry,
            retryDelay: axiosRetry.exponentialDelay,
            retryCondition: (error) => {
                // Добавляем специальную проверку на таймаут
                return axiosRetry.isNetworkOrIdempotentRequestError(error) ||
                    error.code === 'ECONNABORTED' ||
                    error.code === 'ETIMEDOUT';
            },
            shouldResetTimeout: true // Сбрасываем таймер при повторной попытке
        });
    }

    async getVerification(globalId) {
        return await this._loadRecordByglobalId(globalId);
    }

    async parseByGlobalIds(globalIds = []) {
        // Разбиваем массив на чанки
        const chunks = [];
        for (let i = 0; i < globalIds.length; i += this.chunkSize) {
            chunks.push(globalIds.slice(i, i + this.chunkSize));
        }

        const results = [];
        const errors = [];

        // Обрабатываем каждый чанк
        for (const chunk of chunks) {
            const chunkPromises = chunk.map(async (globalId) => {
                try {
                    const result = await this._loadRecordByglobalId(globalId);
                    results.push({ globalId, data: result, success: true });
                } catch (error) {
                    errors.push({ globalId, error: error.message, success: false });
                }
            });

            // Ждем завершения всех запросов в чанке перед переходом к следующему
            await Promise.all(chunkPromises);
        }

        return {
            results: results,
            errors: errors,
            totalProcessed: globalIds.length,
            successCount: results.length,
            errorCount: errors.length
        };
    }

    async _loadRecordByglobalId(globalId) {
        try {
            const { data } = await this.client.get(`/iaux/vri/1-${globalId}?nonpub=1`);
            return data;
        } catch (error) {
            if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') {
                throw new Error(`Превышено время ожидания ответа от сервера (${this.timeout / 1000} секунд)`);
            } else if (error.response) {
                throw new Error(`Запрос завершился с ошибкой ${error.response.status}: ${JSON.stringify(error.response.data)}`);
            } else if (error.request) {
                throw new Error('Сервер не ответил на запрос');
            } else {
                throw new Error(`Ошибка при выполнении запроса: ${error.message}`);
            }
        }
    }

}

export default PublicAPI;
