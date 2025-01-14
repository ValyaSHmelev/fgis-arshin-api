import axios from 'axios';

class PrivateAPI {
    constructor(token) {
        if (!token) {
            throw new Error('API token is required for private API');
        }

        this.client = axios.create({
            baseURL: 'https://fgis.gost.ru/fundmetrology/cm/xcdb/vri/api',
            headers: {
                'Authorization': `Bearer ${token}`,
            }
        });
    }

    async sendApplication(signedApplicationXml) { }

    async getApplicationStatus(applicationId) { }

    async getVerificationStatus(externalId) { }
}

export default PrivateAPI;
