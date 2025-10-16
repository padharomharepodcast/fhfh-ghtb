declare module 'robots-txt-parser' {
  export interface RobotsTxtParser {
    canFetchSync(userAgent: string, path: string): boolean;
    canFetch(userAgent: string, path: string): Promise<boolean>;
    getCrawlDelay(userAgent: string): number | null;
    getSitemaps(): string[];
  }

  export default function robotsTxtParser(robotsTxt: string): RobotsTxtParser;
}
