import { BaseApiClient } from "../BaseApiClient";
import { V1 } from "./types";

export class UploadsClientInternalV1 extends BaseApiClient {
    private urls = {
        getRequestFileUploadToken: () => `/v1/files/upload/token`,
        completeFileUpload: () => `/v1/files/upload/complete`,
    };

    public async getUploadToken(fileName: string, fileSize: number): Promise<V1.FileUploadToken> {
        const getUploadTokenUrl = this.urls.getRequestFileUploadToken();

        return await this.request<V1.FileUploadToken>({ 
            method: 'POST', 
            url: getUploadTokenUrl,
            data: {
                filename: fileName,
                length: fileSize
            }
        });
    }

    public async completeFileUpload(uploadedFile: V1.CompleteFileUpload): Promise<V1.File> {
        const completeFileUploadUrl = this.urls.completeFileUpload();

        return await this.request<V1.File>({ method: 'POST', url: completeFileUploadUrl, data: uploadedFile});
    }
}
