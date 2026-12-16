
export class HttpClient {

    static getJSON(url: string, data?: any, callback?: (json: any)=>void, onerror?: (errmsg: string)=>void) {
        fetch(url, { cache: 'no-store' })
        .then((response) => {
            if (!response.ok) throw new Error(response.status + " " + response.statusText);
            return response.json();
        })
        .then((ret) => {
            if (callback != null) callback(ret);
        })
        .catch((error) => {
            console.log(error);
            if (onerror != null) onerror(String(error));
        });
    }

}
