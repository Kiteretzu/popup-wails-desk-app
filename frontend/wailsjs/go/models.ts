export namespace main {
	
	export class ClipboardItem {
	    id: number;
	    content: string;
	    preview: string;
	    created_at: string;
	    pinned: boolean;
	
	    static createFrom(source: any = {}) {
	        return new ClipboardItem(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.id = source["id"];
	        this.content = source["content"];
	        this.preview = source["preview"];
	        this.created_at = source["created_at"];
	        this.pinned = source["pinned"];
	    }
	}

}

