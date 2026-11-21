import { useBlockProps } from '@wordpress/block-editor';
import { ServerSideRender } from '@wordpress/server-side-render';
import block from './block.json';
import Inspector from './inspector';

export default function (props) {
	const { attributes, context } = props;
	const blockProps = useBlockProps();

	return (
		<div {...blockProps}>
			<Inspector {...props} />
			<ServerSideRender
				block={block.name}
				attributes={{
					post: {
						...attributes.post,
						id: attributes.post.id || context?.postId || 0,
					},
				}}
			/>
		</div>
	);
}
