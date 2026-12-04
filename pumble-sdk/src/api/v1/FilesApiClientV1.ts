import { AxiosInstance } from "axios";
import { BaseApiClient } from "../BaseApiClient";
import { V1 } from "./types";
import { FileuploadApiClientV1 } from "./FileuploadApiClientV1";
import { UploadsClientInternalV1 } from "./UploadsClientInternalV1";
var fs = require('fs');
var path = require('path'); 
var mime = require('mime-types')

export class FilesApiClientV1 extends BaseApiClient {
    private fileuploadApiClient: FileuploadApiClientV1;
    private uploadsClientInternal: UploadsClientInternalV1;
    public constructor(
        protected axiosInstance: AxiosInstance,
        protected fileuploadAxiosInstance: AxiosInstance,
        protected workspaceId: string,
        protected workspaceUserId: string
    ) {
        super(axiosInstance, workspaceId, workspaceUserId);
        this.fileuploadApiClient = new FileuploadApiClientV1(fileuploadAxiosInstance, workspaceId, workspaceUserId);
        this.uploadsClientInternal = new UploadsClientInternalV1(axiosInstance, workspaceId, workspaceUserId);
    }

    public async uploadFile(input: Buffer|Blob|String, options?: V1.FileUploadOptions): Promise<V1.File|null> {
        var processedInput = await this.processInput(input, options);
        if (!processedInput) {
            return null;
        }

        const uploadToken = await this.uploadsClientInternal.getUploadToken(processedInput.name, processedInput.length);

        const uploadedFile = await this.fileuploadApiClient.uploadFile(processedInput.blob, processedInput.name, uploadToken);
        if (!uploadedFile) {
            return null;
        }
        
        return await this.uploadsClientInternal.completeFileUpload(uploadedFile);
    }

    private async processInput(input: Buffer|Blob|String, options?: V1.FileUploadOptions): Promise<V1.ProccessedFile|null> {
        if (typeof input === "string") {
            const buffer = await this.readFile(input);
            if (!buffer) {
                return null;
            }


            const name = options?.name ? options.name : path.parse(input).base;
            const mimeTypeFromPath = mime.lookup(input);
            return {
                blob: new Blob([buffer as BlobPart], {type: options?.mimeType ? options.mimeType : mimeTypeFromPath}),
                name: name,
                length: buffer.length
            };
        }

        if (!options) {
            console.error("File not processed, options are required for Blob and Buffer input types");
            return null;
        }

        if (input instanceof Blob) {
            return {
                blob: input,
                name: options.name,
                length: input.size
            };
        }

        return {
            blob: new Blob([input as BlobPart], {type: options.mimeType ? options.mimeType : 'application/octet-stream'}),
            name: options.name,
            length: input.length
        };
    }

    private async readFile(filePath: String): Promise<Buffer|null> {
        try {
            return fs.readFileSync(filePath);
        } catch (e) {
            console.log(`Error while reading ${filePath}. Err: ${e}.`);
            return null;
        }
    }
}