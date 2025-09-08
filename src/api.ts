import { JokeService } from "./JokeService";


async function main(){
    const jokeService = new JokeService({concurrency: 2, retries: 2, backOffDelayInMs: 50});
    // const singleJoke = await jokeService.getOneJoke();
    // console.log("Joke:", singleJoke);

    const result = await jokeService.fetchManyJokes(3);
    console.log(result);

    console.log("\n");
}
main();