import api, { route } from '@forge/api';
import Resolver from '@forge/resolver';

const resolver = new Resolver();

resolver.define('getSpaceSummary', async (req) => {
  const startedAt = Date.now();
  const functionName = 'getSpaceSummary';
  const accountId = req?.context?.accountId ?? null;
  const spaceKey = req?.payload?.spaceKey ?? req?.context?.extension?.space?.key ?? null;

  // Log point 1: Function call metadata.
  console.log({
    event: 'function_called',
    functionName,
    issueKey: null,
    spaceKey,
    accountId,
    timestamp: new Date().toISOString(),
  });

  if (!spaceKey) {
    throw new Error('Missing spaceKey in payload/context');
  }

  const endpointUrl = `/wiki/api/v2/spaces?keys=${encodeURIComponent(spaceKey)}&limit=1`;
  // Log point 2: Outbound API request endpoint.
  console.log({
    event: 'api_request_sent',
    functionName,
    endpointUrl,
    timestamp: new Date().toISOString(),
  });

  const response = await api.asUser().requestConfluence(
    route`/wiki/api/v2/spaces?keys=${spaceKey}&limit=1`
  );
  const responseBody = await response.json();

  if (!response.ok) {
    throw new Error(
      `Confluence API request failed with status ${response.status}: ${JSON.stringify(responseBody)}`
    );
  }

  const firstSpace = responseBody?.results?.[0] ?? null;
  const result = {
    found: Boolean(firstSpace),
    spaceKey,
    spaceId: firstSpace?.id ?? null,
    spaceName: firstSpace?.name ?? null,
  };

  // Log point 3: Successful completion with duration and summary.
  console.log({
    event: 'function_completed_success',
    functionName,
    durationMs: Date.now() - startedAt,
    resultSummary: {
      found: result.found,
      spaceId: result.spaceId,
      spaceName: result.spaceName,
    },
    timestamp: new Date().toISOString(),
  });

  return result;
});

export const handler = resolver.getDefinitions();
