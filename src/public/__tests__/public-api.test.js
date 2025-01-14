import axios from 'axios';
import MockAdapter from 'axios-mock-adapter';
import { PublicAPI } from '../../index';


const singleVerificationMockData = {
    result: {
        miInfo: {
            singleMI: {
                mitypeNumber: "6736-78",
                mitypeType: "Э365",
                mitypeTitle: "Амперметры и вольтметры",
                mitypeURL: "https://fgis.gost.ru/fundmetrology/registry/4/items/381302",
                manufactureNum: "00000152",
                modification: "Э365"
            }
        },
        vriInfo: {
            organization: "АКЦИОНЕРНАЯ КОМПАНИЯ \"АЛРОСА\" (ПУБЛИЧНОЕ АКЦИОНЕРНОЕ ОБЩЕСТВО)(АК \"АЛРОСА\" (ПАО))",
            signCipher: "ВКА",
            miOwner: "АК \"АЛРОСА\" (ПАО) АГОК ОФ № 14 УЭл",
            vrfDate: "17.04.2024",
            validDate: "16.04.2025",
            docTitle: "И 184-62",
            vriType: "2",
            applicable: {
                certNum: "С-ВКА/17-04-2024/332612230",
                signPass: false,
                signMi: true
            }
        },
        means: {
            mieta: [
                {
                    regNumber: "5893.77.2Р.00886371",
                    mietaURL: "https://fgis.gost.ru/fundmetrology/cm/etalons/886371",
                    mitypeNumber: "5893-77",
                    mitypeURL: "https://fgis.gost.ru/fundmetrology/registry/4/items/372033",
                    mitypeTitle: "Амперметры и миллиамперметры",
                    notation: "Д5014",
                    modification: "Д5014",
                    manufactureNum: "62035",
                    manufactureYear: 1981,
                    rankCode: "2Р",
                    rankTitle: "Эталон 2-го разряда",
                    schemaTitle: "ПРИКАЗ от 17 марта 2021 года N 668"
                }
            ]
        },
        info: {
            briefIndicator: false
        },
        nonpub: {
            conditions: {
                temperature: "22,7 °С",
                pressure: "95,2 кПа",
                hymidity: "44,7 %"
            },
            calibration: false,
            verifiername: "Белоусова Наталья Владимировна"
        }
    }
}


describe('PublicAPI', () => {
    let api;
    let mock;

    beforeEach(() => {
        api = new PublicAPI();
        mock = new MockAdapter(api.client);
    });

    afterEach(() => {
        mock.reset();
    });

    describe('constructor', () => {
        it('should initialize with default options', () => {
            const defaultApi = new PublicAPI();
            expect(defaultApi.baseURL).toBe('https://fgis.gost.ru/fundmetrology/cm');
            expect(defaultApi.chunkSize).toBe(100);
            expect(defaultApi.maxRetry).toBe(10);
            expect(defaultApi.timeout).toBe(5000);
        });

        it('should initialize with custom options', () => {
            const customApi = new PublicAPI({
                baseURL: 'https://custom.api',
                chunkSize: 50,
                maxRetry: 5
            });
            expect(customApi.baseURL).toBe('https://custom.api');
            expect(customApi.chunkSize).toBe(50);
            expect(customApi.maxRetry).toBe(5);
        });
    });

    describe('getVerification', () => {
        it('should successfully fetch verification data', async () => {
            mock.onGet('/iaux/vri/1-332612230?nonpub=1').reply(200, singleVerificationMockData);

            const result = await api.getVerification('332612230');
            expect(result).toEqual(singleVerificationMockData);
        });

    });

    describe('parseByGlobalIds', () => {
        it('should process multiple IDs successfully', async () => {
            mock.onGet('/iaux/vri/1-332612230?nonpub=1').reply(200, singleVerificationMockData);
            mock.onGet('/iaux/vri/1-332612231?nonpub=1').reply(200, singleVerificationMockData);

            const result = await api.parseByGlobalIds(['332612230', '332612231']);

            expect(result.totalProcessed).toBe(2);
            expect(result.successCount).toBe(2);
            expect(result.errorCount).toBe(0);
            expect(result.results).toHaveLength(2);
            expect(result.errors).toHaveLength(0);
        });

        it('should process empty array', async () => {
            const result = await api.parseByGlobalIds([]);

            expect(result.totalProcessed).toBe(0);
            expect(result.successCount).toBe(0);
            expect(result.errorCount).toBe(0);
            expect(result.results).toHaveLength(0);
            expect(result.errors).toHaveLength(0);
        });

        it('should handle chunk processing', async () => {
            const globalIdsMockData = Array.from({ length: 150 }, (_, i) => i.toString());
            globalIdsMockData.forEach(globalId => {
                mock.onGet(`/iaux/vri/1-${globalId}?nonpub=1`).reply(200, singleVerificationMockData);
            });

            const result = await api.parseByGlobalIds(globalIdsMockData);

            expect(result.totalProcessed).toBe(150);
            expect(result.successCount).toBe(150);
            expect(result.results).toHaveLength(150);
        });
    });
});
