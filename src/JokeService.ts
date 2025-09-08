import {http} from "../src/HttpClient";
import {JokeResponse} from "./Model";

interface JokeServiceOptions{
    concurrency?: number,
    retries?: number,
    backOffDelayInMs?: number,
}

interface GetManyJokesResultsError{
    index: number,
    error: unknown
} 

interface GetManyJokesResults{
    jokes: string[],
    errors:GetManyJokesResultsError[]
}

export class JokeService{
    private API_URL_GET_JOKE = "https://api.chucknorris.io/jokes/random"
    private readonly concurrency: number;

    //TODO: implement these later on!
    private readonly retries: number; // Not implemented yet. Need some time to think a good solution
    private readonly backOffDelayInMs: number; // Not implemented yet. It will be implemented when the retries is done

    constructor(opts: JokeServiceOptions = {}){
        this.concurrency = opts.concurrency?? 5;
        this.retries = opts.retries?? 2;
        this.backOffDelayInMs = opts.backOffDelayInMs?? 50;
    }

    private async fetchOneJoke(): Promise<string>{
        
        try{
            const response = await http.get<JokeResponse>(this.API_URL_GET_JOKE);
            if(!response.data || typeof response.data.value !== "string" || response.data.value.trim().length === 0){
                throw new Error("Invalid Response");
            }
            return response.data.value.trim();

        }catch(error){
            throw error;
        }
    }


    public async fetchManyJokes(count: number): Promise<GetManyJokesResults>{
        if(!Number.isInteger(count) || count < 1){
            throw new Error("Please supply a valid number >= 1");
        }

        const jokes = Array.from({length: count}, () => "(Unavailable)");
        const errors: GetManyJokesResultsError[] = [];

        let next = 0;

        const worker = async() => {
            while(true){
                const i = next++;
                if(i>=count)
                    break;
                try{
                    jokes[i] = await this.fetchOneJoke();
                } catch (e){
                    errors.push({index: i, error: e});
                }
            }
        };

        const workerCount = Math.min(this.concurrency, count);
        const workers: Promise<void>[] = Array.from({ length: workerCount }, () => worker());

        await Promise.all(workers);

       return {jokes, errors};


    }
} 