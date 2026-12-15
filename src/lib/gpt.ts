import { GoogleGenerativeAI } from "@google/generative-ai";
 
interface OutputFormat {
  [key: string]: string | string[] | OutputFormat;
}
 
export async function strict_output(
  system_prompt: string,
  user_prompt: string | string[],
  output_format: OutputFormat,
  default_category: string = "",
  output_value_only: boolean = false,
  model: string = "gemini-3.5-flash-lite",
  temperature: number = 1,
  num_tries: number = 3,
  verbose: boolean = false
) {
  // if the user input is in a list, we also process the output as a list of json
  const list_input: boolean = Array.isArray(user_prompt);
  // if the output format contains dynamic elements of < or >, then add to the prompt to handle dynamic elements
  const dynamic_elements: boolean = /<.*?>/.test(JSON.stringify(output_format));
  // if the output format contains list elements of [ or ], then we add to the prompt to handle lists
  const list_output: boolean = /\[.*?\]/.test(JSON.stringify(output_format));
 
  // start off with no error message
  let error_msg: string = "";
 
  for (let i = 0; i < num_tries; i++) {
    let output_format_prompt: string = `\nYou are to output ${
      list_output && "an array of objects in"
    } the following in json format: ${JSON.stringify(
      output_format
    )}. \nDo not put quotation marks or escape character \\ in the output fields.`;
 
    if (list_output) {
      output_format_prompt += `\nIf output field is a list, classify output into the best element of the list.`;
    }
 
    // if output_format contains dynamic elements, process it accordingly
    if (dynamic_elements) {
      output_format_prompt += `\nAny text enclosed by < and > indicates you must generate content to replace it. Example input: Go to <location>, Example output: Go to the garden\nAny output key containing < and > indicates you must generate the key name to replace it. Example input: {'<location>': 'description of location'}, Example output: {school: a place for education}`;
    }
 
    // if input is in a list format, ask it to generate json in a list
    if (list_input) {
      output_format_prompt += `\nGenerate an array of json, one json for each input element.`;
    }
 
    const apiKey = process.env.GOOGLE_GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GOOGLE_GEMINI_API_KEY is not configured");
    }
    const gemini = new GoogleGenerativeAI(apiKey);
    const generativeModel = gemini.getGenerativeModel({
      model: model.startsWith("gemini-") ? model : "gemini-3.5-flash-lite",
      systemInstruction: system_prompt + output_format_prompt + error_msg,
      generationConfig: {
        temperature,
        responseMimeType: "application/json",
      },
    }, { timeout: 30_000 });
    const response = await generativeModel.generateContent(user_prompt.toString());
 
    let res: string = response.response.text().replace(/'/g, '"');
 
    // ensure that we don't replace away apostrophes in text
    res = res.replace(/(\w)"(\w)/g, "$1'$2");
 
    if (verbose) {
      console.log(
        "System prompt:",
        system_prompt + output_format_prompt + error_msg
      );
      console.log("\nUser prompt:", user_prompt);
      console.log("\nGPT response:", res);
    }
 
    // try-catch block to ensure output format is adhered to
    try {
      const parsedOutput: unknown = JSON.parse(res);
      const outputList: unknown[] = list_input
        ? Array.isArray(parsedOutput) ? parsedOutput : []
        : [parsedOutput];
      if (list_input && !Array.isArray(parsedOutput)) {
        throw new Error("Output format not in an array of json");
      }
      if (outputList.some((item) => typeof item !== "object" || item === null || Array.isArray(item))) {
        throw new Error("Output format contains an invalid json object");
      }
 
      // check for each element in the output_list, the format is correctly adhered to
      for (let index = 0; index < outputList.length; index++) {
        const outputItem = outputList[index] as Record<string, unknown>;
        for (const key in output_format) {
          // unable to ensure accuracy of dynamic output header, so skip it
          if (/<.*?>/.test(key)) {
            continue;
          }
 
          // if output field missing, raise an error
          if (!(key in outputItem)) {
            throw new Error(`${key} not in json output`);
          }
 
          // check that one of the choices given for the list of words is an unknown
          if (Array.isArray(output_format[key])) {
            const choices = output_format[key] as string[];
            // ensure output is not a list
            if (Array.isArray(outputItem[key])) {
              outputItem[key] = outputItem[key][0];
            }
            // output the default category (if any) if GPT is unable to identify the category
            if (typeof outputItem[key] === "string" && !choices.includes(outputItem[key]) && default_category) {
              outputItem[key] = default_category;
            }
            // if the output is a description format, get only the label
            if (typeof outputItem[key] === "string" && outputItem[key].includes(":")) {
              outputItem[key] = outputItem[key].split(":")[0];
            }
          }
        }
 
        // if we just want the values for the outputs
        if (output_value_only) {
          outputList[index] = Object.values(outputItem);
          // just output without the list if there is only one element
          if ((outputList[index] as unknown[]).length === 1) {
            outputList[index] = (outputList[index] as unknown[])[0];
          }
        }
      }
 
      return list_input ? outputList : outputList[0];
    } catch (e) {
      error_msg = `\n\nResult: ${res}\n\nError message: ${e}`;
      console.log("An exception occurred:", e);
      console.log("Current invalid json format ", res);
    }
  }
 
  return [];
}