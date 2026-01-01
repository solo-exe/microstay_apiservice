import * as fs from 'fs';
import { formatter } from 'src/helpers';

export class TemplateEngine {
  private static helpers: Record<string, (...args: any[]) => string> = {
    uppercase: (val: string) => val.toUpperCase(),
    lowercase: (val: string) => val.toLowerCase(),
    capitalize: (val: string) => val.charAt(0).toUpperCase() + val.slice(1),

    formatCurrency: (val: number | string) => {
      const num = Number(val);
      return isNaN(num) ? String(val) : formatter.format(num);
    },

    // Helper to handle line breaks for address
    addressBreaks: (val: string) => {
      if (!val) return '';
      return String(val)
        .split(',')
        .map((e) => e.trim())
        .join('<br>');
    },
  };

  private static getTemplate(template: string): string | undefined {
    const filename = template.endsWith('.html') ? template : `${template}.html`;
    try {
      return fs.readFileSync(`src/email/templates/${filename}`, 'utf8');
    } catch (error) {
      console.error(`Error reading template file: ${filename}`, error);
      throw error;
      // return undefined;
    }
  }

  static parseTemplate(template: string, data: any): string {
    const html = TemplateEngine.getTemplate(template);
    if (!html) {
      throw new Error(`Template ${template} not found`);
    }
    return TemplateEngine.parseTemplateWithHtml(html, data);
  }

  static parseTemplateWithHtml(html: string, data: any): string {
    let output = html;
    // Inject default globals (can be overridden by provided data)
    const enrichedData = { currentYear: new Date().getFullYear(), ...data };

    // Conditionals with optional else
    output = output.replace(
      /{{#if (.+?)}}([\s\S]*?)({{else}}([\s\S]*?))?{{\/if}}/g,
      (match, key, truthy, _, falsy) => {
        const value = TemplateEngine.resolveKey(enrichedData, key.trim());
        return value ? truthy : falsy || '';
      },
    );

    // Loops
    output = output.replace(/{{#each (.+?)}}([\s\S]*?){{\/each}}/g, (match, key, block) => {
      const items = TemplateEngine.resolveKey(enrichedData, key.trim());
      if (!Array.isArray(items)) return '';
      return items.map((item) => TemplateEngine.parseTemplateWithHtml(block, item)).join('');
    });

    // Helpers: {{helperName arg1 arg2}}
    output = output.replace(/{{(\w+)\s+([^{]+?)}}/g, (match, helperName, argsStr) => {
      const helper = TemplateEngine.helpers[helperName];
      if (!helper) return match;
      const args = argsStr
        .trim()
        .split(/\s+/)
        .map((arg: string) => {
          const value = TemplateEngine.resolveKey(enrichedData, arg.trim());
          return value !== undefined ? value : arg;
        });
      try {
        return helper(...args);
      } catch {
        return match;
      }
    });

    // Replace variables: {{key}}
    const flattenedData = TemplateEngine.flatten(enrichedData);
    for (const key in flattenedData) {
      const regex = new RegExp(`{{${TemplateEngine.escapeRegex(key)}}}`, 'g');
      const value = flattenedData[key];
      if (value !== undefined && value !== null) {
        output = output.replace(regex, String(value));
      }
    }

    return output;
  }

  private static flatten(
    obj: any,
    parentKey = '',
    result: Record<string, any> = {},
  ): Record<string, any> {
    for (const key in obj) {
      const propName = parentKey ? `${parentKey}.${key}` : key;
      const value = obj[key];

      if (Array.isArray(value)) {
        if (value.every((item: any) => typeof item === 'string' || typeof item === 'number')) {
          result[propName] = value.join(', ');
        } else {
          value.forEach((item: any, index: number) => {
            TemplateEngine.flatten(item, `${propName}[${index}]`, result);
          });
        }
      } else if (typeof value === 'object' && value !== null) {
        TemplateEngine.flatten(value, propName, result);
      } else {
        result[propName] = value;
      }
    }
    return result;
  }

  private static resolveKey(obj: any, path: string): any {
    return path
      .split('.')
      .reduce((acc, key) => (acc && acc[key] !== undefined ? acc[key] : undefined), obj);
  }

  private static escapeRegex(str: string): string {
    return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }
}
