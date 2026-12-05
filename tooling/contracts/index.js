import openapiTS, { astToString } from 'openapi-typescript';

export async function typesFor(url) {
  return astToString(await openapiTS(url));
}
